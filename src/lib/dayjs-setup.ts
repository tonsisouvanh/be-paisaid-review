// dayjs-setup.ts
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

// optional: make Laos the default for the whole app
dayjs.tz.setDefault('Asia/Vientiane');

export default dayjs;
