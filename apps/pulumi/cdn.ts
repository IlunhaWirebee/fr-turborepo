import * as pulumi from '@pulumi/pulumi';
import * as aws from '@pulumi/aws';

export interface CdnResult {
    staticBucketName: pulumi.Output<string>;
    distributionDomainName: pulumi.Output<string>;
    distributionId: pulumi.Output<string>;
}

export function createCdn(domain: string): CdnResult {

    const staticBucket = new aws.s3.BucketV2("static-bucket", {
        bucket: `static.${domain}`,
        forceDestroy: false,
    });

    const staticBucketOwnershipControl = new aws.s3.BucketOwnershipControls("static-bucket-ownership-control", {
        bucket: staticBucket.id,
        rule: {
            objectOwnership: "BucketOwnerPreferred",
        },
    });

    const staticBucketAcl = new aws.s3.BucketAclV2("static-bucket-acl", {
        bucket: staticBucket.id,
        acl: "private",
    }, {
        dependsOn: [staticBucketOwnershipControl],
    });

    const originAccessControl = new aws.cloudfront.OriginAccessControl("origin-access-control", {
        name: `static.${domain}`,
        originAccessControlOriginType: "s3",
        signingBehavior: "always",
        signingProtocol: "sigv4",
    });

    const distribution = new aws.cloudfront.Distribution("distribution", {
        comment: "Managed by Pulumi",
        origins: [{
            domainName: staticBucket.bucketRegionalDomainName,
            originAccessControlId: originAccessControl.id,
            originId: staticBucket.bucketRegionalDomainName,
        }],
        enabled: true,
        isIpv6Enabled: true,
        priceClass: "PriceClass_100",
        viewerCertificate: {
            cloudfrontDefaultCertificate: true,
        },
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
    });

    const staticBucketPolicy = new aws.s3.BucketPolicy("static-bucket-policy", {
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
                        distribution.arn
                    ],
                }],
            }],
        }).json,
    });

    return {
        staticBucketName: staticBucket.bucket,
        distributionDomainName: distribution.domainName,
        distributionId: distribution.id,
    };
}
