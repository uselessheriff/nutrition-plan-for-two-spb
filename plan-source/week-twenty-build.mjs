import {writeFile} from 'node:fs/promises';
import {weekTwenty} from './week-twenty.mjs';
await writeFile(new URL('../app/week-twenty-data.json',import.meta.url),JSON.stringify(weekTwenty,null,2)+'\n');
