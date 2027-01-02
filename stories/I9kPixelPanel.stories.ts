import type { Meta, StoryObj } from '@storybook/vue3-vite';

import I9kButton from '../src/components/I9kButton.vue';
import I9kPixelIcon from '../src/components/I9kPixelIcon.vue';
import I9kPixelPanel from '../src/components/I9kPixelPanel.vue';

const meta = {
  title: 'Components/I9kPixelPanel',
  component: I9kPixelPanel,
  args: { tone: 'primary' },
  argTypes: { tone: { control: 'inline-radio', options: ['neutral', 'primary'] } },
} satisfies Meta<typeof I9kPixelPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

const components = { I9kButton, I9kPixelIcon, I9kPixelPanel };

export const Default: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `
      <I9kPixelPanel v-bind="args">
        <template #bar><I9kPixelIcon name="prompt" /><strong>prompt.md</strong></template>
        <template #action><I9kButton size="sm">Copy</I9kButton></template>
        Save the current state as a commit.
      </I9kPixelPanel>
    `,
  }),
};

export const LessonResources: Story = {
  render: () => ({
    components,
    template: `
      <div style="display: grid; gap: var(--spacing-6)">
        <I9kPixelPanel>
          <template #bar><I9kPixelIcon name="link" /><strong>GitHub CLI</strong></template>
          <template #action><I9kButton size="sm">Open</I9kButton></template>
        </I9kPixelPanel>
        <I9kPixelPanel>
          <template #bar><I9kPixelIcon name="note" /><strong>Note</strong></template>
          Save your work before any big change.
        </I9kPixelPanel>
        <I9kPixelPanel>
          <template #bar><I9kPixelIcon name="quiz" /><strong>Quiz</strong></template>
          <template #action><I9kButton size="sm" variant="primary">Start quiz</I9kButton></template>
        </I9kPixelPanel>
      </div>
    `,
  }),
};

export const LongName: Story = {
  render: () => ({
    components,
    template: `
      <I9kPixelPanel>
        <template #bar><I9kPixelIcon name="file" /><strong>the-complete-ai-native-software-engineer-release-checklist-2027.pdf</strong></template>
        <template #action><I9kButton size="sm">Download</I9kButton></template>
      </I9kPixelPanel>
    `,
  }),
};

export const Rtl: Story = {
  render: () => ({
    components,
    template: `
      <I9kPixelPanel tone="primary" dir="rtl" lang="ar">
        <template #bar><I9kPixelIcon name="quiz" /><strong>اختبار قصير</strong></template>
        <template #action><I9kButton size="sm">ابدأ الاختبار</I9kButton></template>
        سؤال واحد عن اللي فات.
      </I9kPixelPanel>
    `,
  }),
};
