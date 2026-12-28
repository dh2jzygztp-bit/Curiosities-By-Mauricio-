// The size of a video's picture: "size: [1920, 1080]" in its video.js, or 1080x1920 when it says nothing.
//   const { size, query } = require('./size')(file)   →   size = {width, height}; query = '&size=1920x1080' or ''
const fs = require('fs');
module.exports = file => { const m = /\bsize:\s*\[(\d+),\s*(\d+)\]/.exec(fs.readFileSync(file, 'utf8')), size = m ? { width: +m[1], height: +m[2] } : { width: 1080, height: 1920 };
  return { size, query: m ? `&size=${size.width}x${size.height}` : '' }; };
