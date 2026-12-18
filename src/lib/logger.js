function write(level, message, meta = {}) {
  const line = JSON.stringify({ level, message, time: new Date().toISOString(), ...meta });
  if (level === 'error') console.error(line);
  else console.log(line);
}

export const logger = {
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, error, meta) =>
    write('error', message, { error: error?.message, stack: error?.stack, ...meta }),
};
