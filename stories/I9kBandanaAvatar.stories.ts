import type { Meta, StoryObj } from '@storybook/vue3-vite';

import I9kBandanaAvatar from '../src/components/I9kBandanaAvatar.vue';

// Stand-ins drawn inline, so the stories need no asset: a face whose eyes sit
// where the default bandana position expects them, and an orange band to use in
// place of the component's own bandana.
const src =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23cfe6d8'/%3E%3Cpath d='M24 200q0-82 66-82t66 82z' fill='%2316643a'/%3E%3Ccircle cx='90' cy='66' r='36' fill='%23e8b98a'/%3E%3Ccircle cx='79' cy='60' r='4' fill='%23222'/%3E%3Ccircle cx='101' cy='60' r='4' fill='%23222'/%3E%3Cpath d='M79 82q11 9 22 0' fill='none' stroke='%23222' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E";

const bandanaSrc =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 330 100'%3E%3Cpath d='M0 22q165-30 330 0v56q-165 30-330 0z' fill='%23e85a02'/%3E%3Cellipse cx='96' cy='50' rx='26' ry='15' fill='%23fff'/%3E%3Cellipse cx='234' cy='50' rx='26' ry='15' fill='%23fff'/%3E%3C/svg%3E";

const meta = {
  title: 'Components/I9kBandanaAvatar',
  component: I9kBandanaAvatar,
  args: { src, alt: 'A person', size: 'md', pixel: true },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    loading: { control: 'select', options: ['eager', 'lazy'] },
  },
} satisfies Meta<typeof I9kBandanaAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SmoothRing: Story = { args: { pixel: false } };

export const OwnBandanaImage: Story = { args: { bandanaSrc } };

export const Sizes: Story = {
  render: (args) => ({
    components: { I9kBandanaAvatar },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; gap: var(--spacing-11); align-items: center; padding: var(--spacing-8)">
        <I9kBandanaAvatar v-bind="args" size="sm" />
        <I9kBandanaAvatar v-bind="args" size="md" />
        <I9kBandanaAvatar v-bind="args" size="lg" />
      </div>
    `,
  }),
};
