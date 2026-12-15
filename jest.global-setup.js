// Tests run in Spain's time zone (with daylight saving), as the app does, on any machine.
module.exports = () => {
  process.env.TZ = 'Europe/Madrid';
};
