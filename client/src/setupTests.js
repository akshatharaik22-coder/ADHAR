import '@testing-library/jest-dom';
// react-router v7 needs TextEncoder/TextDecoder, which the jsdom test environment lacks.
import { TextEncoder, TextDecoder } from 'util';
if (!global.TextEncoder) global.TextEncoder = TextEncoder;
if (!global.TextDecoder) global.TextDecoder = TextDecoder;
