module.exports = ({ config }) => {
  if (process.env.OZZZLE_GITHUB_PAGES !== '1') {
    return config;
  }

  return {
    ...config,
    web: { ...config.web, output: 'static' },
    experiments: { ...config.experiments, baseUrl: '/client' },
  };
};
