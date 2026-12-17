import { config } from '@ringieraxelspringer/eslint-config';

export default [{ ignores: ['src/version.generated.ts'] }, ...config({ useReact: true })];
