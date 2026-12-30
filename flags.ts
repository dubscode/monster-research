import { flag } from 'flags/next';

export const paginateMonstersFlag = flag<boolean>({
  key: 'paginate-monsters',
  defaultValue: false,
  description: 'Use paginated monster query to get more results',
  options: [
    { value: false, label: 'Off' },
    { value: true, label: 'On' }
  ],
  decide: () => false
});
