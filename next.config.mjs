const backend = (process.env.DJANGO_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
export default {
  async rewrites() {
    return [{source:'/backend-media/:path*', destination:`${backend}/media/:path*`}];
  },
};
