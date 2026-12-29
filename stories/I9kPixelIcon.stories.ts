import type { Meta, StoryObj } from '@storybook/vue3-vite';

import I9kPixelIcon from '../src/components/I9kPixelIcon.vue';
import { I9K_PIXEL_ICON_NAMES } from '../src/types/icons';

const tones = ['accent', 'primary', 'neutral'] as const;

const meta = {
  title: 'Components/I9kPixelIcon',
  component: I9kPixelIcon,
  args: { name: 'prompt', tone: 'accent' },
  argTypes: {
    name: { control: 'select', options: I9K_PIXEL_ICON_NAMES },
    tone: { control: 'select', options: tones },
  },
} satisfies Meta<typeof I9kPixelIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllTones: Story = {
  render: () => ({
    components: { I9kPixelIcon },
    setup: () => ({ names: I9K_PIXEL_ICON_NAMES, tones }),
    template: `
      <div style="display: grid; gap: var(--spacing-6)">
        <div v-for="tone in tones" :key="tone" style="display: flex; flex-wrap: wrap; gap: var(--spacing-6)">
          <I9kPixelIcon v-for="name in names" :key="name" :name="name" :tone="tone" />
        </div>
      </div>
    `,
  }),
};
