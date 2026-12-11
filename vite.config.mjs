import fs from 'node:fs';
import { defineConfig } from 'vite';

const isDocker = fs.existsSync('/.dockerenv');

export default defineConfig(({ mode }) => {
  const isMinify = mode === 'minify';

  return {
    root: '.',
    publicDir: false,
    plugins: [
      {
        name: 'demo-dev-server',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url === '/' || req.url === '/demo') {
              res.writeHead(302, { Location: '/demo/' });
              res.end();
              return;
            }
            next();
          });
        },
        transformIndexHtml(html) {
          return html
            .replace(
              'href="../dist/css/style.min.css"',
              'href="/src/sass/style.scss"'
            )
            .replace(
              '<script type="text/javascript" src="../dist/js/jq.schedule.min.js"></script>',
              '<script type="module">import TimeSchedule from "/src/ts/jq.schedule.ts"; window.TimeSchedule = TimeSchedule;</script>'
            );
        }
      }
    ],
    server: {
      host: true,
      open: isDocker ? false : '/demo/index.html',
      port: 3000
    },
    build: {
      outDir: 'dist/js',
      emptyOutDir: false,
      minify: isMinify,
      sourcemap: isMinify,
      lib: {
        entry: 'src/ts/jq.schedule.ts',
        name: 'TimeSchedule',
        formats: isMinify ? ['umd'] : ['umd', 'es'],
        fileName: (format) => {
          if (isMinify) {
            return 'jq.schedule.min.js';
          }
          return format === 'es' ? 'jq.schedule.mjs' : 'jq.schedule.js';
        }
      }
    }
  };
});
