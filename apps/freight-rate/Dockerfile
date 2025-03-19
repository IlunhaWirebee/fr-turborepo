###################
# BUILD FOR PRODUCTION
###################

FROM node:18-alpine AS build

WORKDIR /usr/src/app

# Copy application dependency manifests to the container image.
# A wildcard is used to ensure copying both package.json AND package-lock.json (when available).
# Copying this first prevents re-running npm install on every code change.
COPY package*.json ./

# Install app dependencies using the `npm ci` command instead of `npm install`
RUN npm ci

# Set public environment variables
ARG API_ENDPOINT_URL
ENV NEXT_PUBLIC_API_ENDPOINT_URL=$API_ENDPOINT_URL

ARG WIREBEE_API_ENDPOINT_URL
ENV NEXT_PUBLIC_WIREBEE_API_ENDPOINT_URL=$WIREBEE_API_ENDPOINT_URL

ARG AUTH_DOMAIN
ENV NEXT_PUBLIC_AUTH_DOMAIN=$AUTH_DOMAIN

ARG AUTH_CLIENT_ID
ENV NEXT_PUBLIC_AUTH_CLIENT_ID=$AUTH_CLIENT_ID

ARG AUTH_CONNECTION
ENV NEXT_PUBLIC_AUTH_CONNECTION=$AUTH_CONNECTION

ARG AUTH_API_CLIENT_ID
ENV NEXT_PUBLIC_AUTH_API_CLIENT_ID=$AUTH_API_CLIENT_ID

ARG GOOGLE_MAPS_API_KEY
ENV NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=$GOOGLE_MAPS_API_KEY

ARG RECAPTCHA_SITE_KEY
ENV NEXT_PUBLIC_RECAPTCHA_SITE_KEY=$RECAPTCHA_SITE_KEY

ARG HERE_API_KEY
ENV NEXT_PUBLIC_HERE_API_KEY=$HERE_API_KEY

ARG SANITY_PROJECT_ID
ENV NEXT_PUBLIC_SANITY_PROJECT_ID=$SANITY_PROJECT_ID

ARG SANITY_DATASET
ENV NEXT_PUBLIC_SANITY_DATASET=$SANITY_DATASET

ARG SANITY_API_VERSION
ENV NEXT_PUBLIC_SANITY_API_VERSION=$SANITY_API_VERSION

ARG TAI_ADMIN_CUSTOMER_REF_NUMBER
ENV NEXT_PUBLIC_TAI_ADMIN_CUSTOMER_REF_NUMBER=$TAI_ADMIN_CUSTOMER_REF_NUMBER

ARG STAX_FORM_TOKEN
ENV NEXT_PUBLIC_STAX_FORM_TOKEN=$STAX_FORM_TOKEN

ARG STRIPE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$STRIPE_PUBLISHABLE_KEY


# Bundle app source
COPY . .

# Run the build command which creates the production bundle
ENV NX_SKIP_NX_CACHE true
RUN npx nx run freight-rate:build --prod

# Clean dependencies to production only
ENV NODE_ENV production
RUN npm prune --production

###################
# PRODUCTION
###################

FROM node:18-alpine AS production

# Copy the bundled code from the build stage to the production image
WORKDIR /usr/src/app
COPY --chown=node:node --from=build /usr/src/app/apps/freight-rate/scripts/start.sh ./start.sh
COPY --chown=node:node --from=build /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=build /usr/src/app/apps/freight-rate/.next ./.next
COPY --chown=node:node --from=build /usr/src/app/apps/freight-rate/public ./public

# Start the server using the production build
EXPOSE 3000

RUN chmod +x ./start.sh
CMD [ "sh", "./start.sh" ]
