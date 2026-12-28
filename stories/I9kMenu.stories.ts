import type { Meta, StoryObj } from '@storybook/vue3-vite';

import I9kMenu from '../src/components/I9kMenu.vue';

const meta = {
  title: 'Components/I9kMenu',
  component: I9kMenu,
  args: {
    label: 'Actions',
    groups: [
      [
        { id: 'grant', label: 'Grant access' },
        { id: 'payment', label: 'Record a payment' },
      ],
      [{ id: 'admin', label: 'Make admin' }],
    ],
  },
} satisfies Meta<typeof I9kMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => ({
    components: { I9kMenu },
    setup: () => ({ args }),
    template: `<div style="display: flex; justify-content: flex-end; min-height: 14rem">
  <I9kMenu v-bind="args" />
</div>`,
  }),
};

export const ArabicRtl: Story = {
  args: {
    label: 'الإجراءات',
    groups: [[{ id: 'grant', label: 'منح الصلاحية' }], [{ id: 'admin', label: 'اجعله مشرفًا' }]],
  },
  render: (args) => ({
    components: { I9kMenu },
    setup: () => ({ args }),
    template: `<div dir="rtl" lang="ar" style="display: flex; justify-content: flex-end; min-height: 14rem">
  <I9kMenu v-bind="args" />
</div>`,
  }),
};
