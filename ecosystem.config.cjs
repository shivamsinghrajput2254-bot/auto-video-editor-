module.exports = {
  apps: [
    {
      name: 'autoedit-studio',
      script: 'server/index.mjs',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '6G',
      env: {
        NODE_ENV: 'production',
        PORT: 3456,
        HOST: '0.0.0.0',
      },
    },
  ],
};
