import type { Meta, StoryObj } from '@storybook/vue3-vite';
import I9kSectionHeading from '../src/components/I9kSectionHeading.vue';

const meta = {
  title: 'Components/I9kSectionHeading',
  component: I9kSectionHeading,
  args: {
    title: 'Speaking',
    description: 'Practical sessions grounded in building, shipping, and leading with AI.',
  },
} satisfies Meta<typeof I9kSectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AccentPhrase: Story = {
  args: { title: 'Not talk. *Numbers.*' },
};

export const WithEyebrow: Story = { args: { eyebrow: 'Talks' } };

export const WithEyebrowArabic: Story = {
  args: {
    eyebrow: 'المحاضرات',
    title: 'الدورات',
    description: 'جلسات عملية عن بناء البرمجيات بالـAI.',
  },
  render: (args) => ({
    components: { I9kSectionHeading },
    setup: () => ({ args }),
    template: '<div lang="ar" dir="rtl"><I9kSectionHeading v-bind="args" /></div>',
  }),
};
