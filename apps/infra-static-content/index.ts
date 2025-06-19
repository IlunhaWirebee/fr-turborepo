import * as pulumi from '@pulumi/pulumi';
import * as aws from '@pulumi/aws';
import * as cloudflare from "@pulumi/cloudflare";
import { registerAutoTags } from './autotag';

const config = new pulumi.Config();
const domain = config.require('domain');

// Automatically inject tags.
registerAutoTags({
  'user:Project': pulumi.getProject(),
  'user:Environment': pulumi.getStack(),
});

const cloudflareZoneId = config.require("cloudflareZoneId");
const subdomain = config.require("subdomain");

if (!domain) {
  throw new Error("Domain is required");
}
if (!cloudflareZoneId) {
  throw new Error("Cloudflare Zone ID is required");
}
if (subdomain.endsWith(".")) {
  throw new Error("Subdomain cannot end with a dot");
}
if (domain.endsWith(".")) {
  throw new Error("Domain cannot end with a dot");
}

const staticBucket = new aws.s3.BucketV2("bucket", {
  forceDestroy: false,
});

const staticBucketOwnershipControl = new aws.s3.BucketOwnershipControls("bucket-ownership-control", {
  bucket: staticBucket.id,
  rule: {
      objectOwnership: "BucketOwnerPreferred",
  },
});

const staticBucketAcl = new aws.s3.BucketAclV2("bucket-acl", {
  bucket: staticBucket.id,
  acl: "private",
}, {
  dependsOn: [staticBucketOwnershipControl],
});

const originAccessControl = new aws.cloudfront.OriginAccessControl("origin-access-control", {
  originAccessControlOriginType: "s3",
  signingBehavior: "always",
  signingProtocol: "sigv4",
});

const cert = new aws.acm.Certificate("certificate", {
  domainName: `${subdomain}.${domain}`,
  validationMethod: "DNS",
});

const validationRecords = cert.domainValidationOptions.apply(options => {
  const uniqueOptions = new Map();
  options.forEach(option => {
      uniqueOptions.set(option.resourceRecordName, option);
  });
  return Array.from(uniqueOptions.values()).map(
      (option, i) =>
          new cloudflare.Record(`cert-validation-${i}`, {
              zoneId: cloudflareZoneId,
              name: option.resourceRecordName,
              type: option.resourceRecordType,
              content: option.resourceRecordValue,
              ttl: 60,
          }) as cloudflare.Record
  );
});

const certValidation = new aws.acm.CertificateValidation('cert-validation', {
  certificateArn: cert.arn,
  validationRecordFqdns: validationRecords.apply(records => records.map(record => record.hostname)),
});



const webAcl = new aws.wafv2.WebAcl('web-acl', {
  defaultAction: {
    allow: {},
  },
  scope: 'CLOUDFRONT',
  visibilityConfig: {
    sampledRequestsEnabled: true,
    cloudwatchMetricsEnabled: true,
    metricName: 'web-acl',
  },
  rules: [
    {
      name: 'AWS-AWSManagedRulesAmazonIpReputationList',
      priority: 0,
      overrideAction: {
        none: {},
      },
      statement: {
        managedRuleGroupStatement: {
          name: 'AWSManagedRulesAmazonIpReputationList',
          vendorName: 'AWS',
        },
      },
      visibilityConfig: {
        sampledRequestsEnabled: true,
        cloudwatchMetricsEnabled: true,
        metricName: 'aws-managed-rules-amazon-ip-reputation-list',
      },
    },
    {
      name: 'AWS-AWSManagedRulesCommonRuleSet',
      priority: 1,
      overrideAction: {
        none: {},
      },
      statement: {
        managedRuleGroupStatement: {
          name: 'AWSManagedRulesCommonRuleSet',
          vendorName: 'AWS',
        },
      },
      visibilityConfig: {
        sampledRequestsEnabled: true,
        cloudwatchMetricsEnabled: true,
        metricName: 'aws-managed-rules-common-rule-set',
      },
    },
    {
      name: 'AWS-AWSManagedRulesKnownBadInputsRuleSet',
      priority: 2,
      overrideAction: {
        none: {},
      },
      statement: {
        managedRuleGroupStatement: {
          name: 'AWSManagedRulesKnownBadInputsRuleSet',
          vendorName: 'AWS',
        },
      },
      visibilityConfig: {
        sampledRequestsEnabled: true,
        cloudwatchMetricsEnabled: true,
        metricName: 'aws-managed-rules-known-bad-inputs-rule-set',
      },
    },
    {
      name: 'BlockCloudFrontDomain',
      priority: 3,
      action: {
        block: {},
      },
      statement: {
        byteMatchStatement: {
          searchString: 'cloudfront.net',
          fieldToMatch: {
            singleHeader: {
              name: 'host',
            },
          },
          textTransformations: [
            {
              priority: 0,
              type: 'NONE',
            },
          ],
          positionalConstraint: 'ENDS_WITH',
        },
      },
      visibilityConfig: {
        sampledRequestsEnabled: true,
        cloudwatchMetricsEnabled: true,
        metricName: 'block-cloudfront-domain',
      },
    },
  ],
});

const distribution = new aws.cloudfront.Distribution("distribution", {
  enabled: true,
  priceClass: "PriceClass_100",
  comment: "Managed by Pulumi",
  isIpv6Enabled: true,
  aliases: [`${subdomain}.${domain}`],
  viewerCertificate: {
      acmCertificateArn: cert.arn,
      sslSupportMethod: "sni-only",
  },
  webAclId: webAcl.arn,
  origins: [{
      domainName: staticBucket.bucketRegionalDomainName,
      originAccessControlId: originAccessControl.id,
      originId: staticBucket.bucketRegionalDomainName,
  }],
  restrictions: {
      geoRestriction: {
          restrictionType: "none",
      },
  },
  defaultCacheBehavior: {
      allowedMethods: ["GET", "HEAD", "OPTIONS"],
      cachedMethods: ["GET", "HEAD", "OPTIONS"],
      targetOriginId: staticBucket.bucketRegionalDomainName,
      viewerProtocolPolicy: "redirect-to-https",
      cachePolicyId: "658327ea-f89d-4fab-a63d-7e88639e58f6",
      originRequestPolicyId: "88a5eaf4-2fd4-4709-b370-b4c650ea3fcf",
      minTtl: 0,
      defaultTtl: 0,
      maxTtl: 0,
      compress: true,
  },
  orderedCacheBehaviors: [
      {
          pathPattern: "/static/*",
          allowedMethods: ["GET", "HEAD", "OPTIONS"],
          cachedMethods: ["GET", "HEAD", "OPTIONS"],
          targetOriginId: staticBucket.bucketRegionalDomainName,
          viewerProtocolPolicy: "redirect-to-https",
          cachePolicyId: "658327ea-f89d-4fab-a63d-7e88639e58f6",
          originRequestPolicyId: "88a5eaf4-2fd4-4709-b370-b4c650ea3fcf",
          minTtl: 0,
          defaultTtl: 0,
          maxTtl: 0,
          compress: true,
      },
      {
          pathPattern: "/media/*",
          allowedMethods: ["GET", "HEAD", "OPTIONS"],
          cachedMethods: ["GET", "HEAD", "OPTIONS"],
          targetOriginId: staticBucket.bucketRegionalDomainName,
          viewerProtocolPolicy: "redirect-to-https",
          cachePolicyId: "658327ea-f89d-4fab-a63d-7e88639e58f6",
          originRequestPolicyId: "88a5eaf4-2fd4-4709-b370-b4c650ea3fcf",
          minTtl: 0,
          defaultTtl: 0,
          maxTtl: 0,
          compress: true,
      },
  ],
}, {
  dependsOn: [certValidation],
});

const staticBucketPolicy = new aws.s3.BucketPolicy("bucket-policy", {
  bucket: staticBucket.id,
  policy: aws.iam.getPolicyDocumentOutput({
      statements: [{
          actions: ["s3:GetObject"],
          resources: [
              staticBucket.arn.apply(arn => `${arn}/*`)
          ],
          principals: [{
              type: "Service",
              identifiers: ["cloudfront.amazonaws.com"],
          }],
          conditions: [{
              test: "StringEquals",
              variable: "AWS:SourceArn",
              values: [
                  distribution.arn,
              ],
          }],
      }],
  }).json,
});

const staticRecord = new cloudflare.Record("record", {
  zoneId: cloudflareZoneId,
  name: `${subdomain}.${domain}`,
  type: "CNAME",
  content: distribution.domainName,
});

export const staticBucketName = staticBucket.bucket;
export const distributionId = distribution.id;
export const distributionDomainName = distribution.domainName;
export const url = pulumi.interpolate`https://${subdomain}.${domain}`;
