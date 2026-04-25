const QRCode = require('qrcode');

/**
 * Generate a QR code as a base64 data URL
 * @param {string} data - The data to encode
 * @returns {Promise<string>} base64 PNG data URL
 */
const generateQRCode = async (data) => {
  return await QRCode.toDataURL(data, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    quality: 0.92,
    margin: 2,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
    width: 300,
  });
};

/**
 * Generate a QR code as a buffer
 * @param {string} data - The data to encode
 * @returns {Promise<Buffer>} PNG buffer
 */
const generateQRBuffer = async (data) => {
  return await QRCode.toBuffer(data, {
    errorCorrectionLevel: 'H',
    type: 'png',
    margin: 2,
    width: 300,
  });
};

module.exports = { generateQRCode, generateQRBuffer };
