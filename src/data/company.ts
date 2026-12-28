export interface BusinessAddress {
  address: string;
  city: string;
  state: string;
  zip: string;
}

export const company = {
  name: 'Astro AWS Demo',
  website: 'https://d3jgxjqpbuq7sf.cloudfront.net',
  phone: '(508) 315-9458',
  email: 'info@astro-aws-demo.com',
  addresses: [
    {
      address: '123 Main St.',
      city: 'Anytown',
      state: 'CA',
      zip: '12345',
      country: 'US',
    },
    {
      address: '456 Oak Ave.',
      city: 'Othertown',
      state: 'NY',
      zip: '67890',
      country: 'US',
    },
  ],
  socials: [
    {
      name: 'Facebook',
      href: 'https://www.facebook.com',
      network: 'facebook',
    },
  ],
  hours: 'Monday - Friday: 8AM - 6PM, Saturday - Sunday: 9AM - 4PM',
  licenses: {
    MDPU: '123123',
    DOT: '123123',
    MC: '123123',
  },
  urls: {
    googleMaps: 'maps.google.com',
    yelp: 'yelp.com',
    facebook: 'facebook.com',
    instagram: 'instagram.com',
    twitter: 'twitter.com',
    thumbtack: 'thumbtack.com',
  },
  // Analytics IDs
  googleAnalyticsId: 'G-123123123',
  googleTagManagerId: 'GTM-123123123',
};
