import * as pulumi from '@pulumi/pulumi';
import * as aws from '@pulumi/aws';
import { registerAutoTags } from './autotag';
import { createCdn } from './cdn'

const config = new pulumi.Config();
const domain = config.require('domain');

// Automatically inject tags.
registerAutoTags({
  'user:Project': pulumi.getProject(),
  'user:Environment': pulumi.getStack(),
});

const cdn = createCdn(domain);

export const staticBucketName = cdn.staticBucketName;
export const distributionDomainName = cdn.distributionDomainName;
export const distributionId = cdn.distributionId;
