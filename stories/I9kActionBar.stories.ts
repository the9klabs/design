import type { Meta, StoryObj } from '@storybook/vue3-vite';

import I9kActionBar from '../src/components/I9kActionBar.vue';
import I9kBadge from '../src/components/I9kBadge.vue';
import I9kButton from '../src/components/I9kButton.vue';
import I9kMenu from '../src/components/I9kMenu.vue';

const meta = {
  title: 'Components/I9kActionBar',
  component: I9kActionBar,
  args: { label: 'Lesson actions' },
} satisfies Meta<typeof I9kActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => ({
    components: { I9kActionBar, I9kBadge, I9kButton, I9kMenu },
    setup: () => ({ args, groups: [[{ id: 'archive', label: 'Archive' }]] }),
    template: `<div>
  <div style="min-height: 120vh">A long page</div>
  <I9kActionBar v-bind="args">
    <template #status><I9kBadge size="sm">Draft</I9kBadge> Unsaved changes</template>
    <I9kMenu label="More" placement="top" :groups="groups" />
    <I9kButton variant="primary">Save</I9kButton>
  </I9kActionBar>
</div>`,
  }),
};

export const ArabicRtl: Story = {
  args: { label: 'إجراءات الدرس' },
  render: (args) => ({
    components: { I9kActionBar, I9kBadge, I9kButton, I9kMenu },
    setup: () => ({ args, groups: [[{ id: 'archive', label: 'أرشفة' }]] }),
    template: `<div dir="rtl" lang="ar">
  <div style="min-height: 120vh">صفحة طويلة</div>
  <I9kActionBar v-bind="args">
    <template #status><I9kBadge size="sm">مسودة</I9kBadge> تغييرات غير محفوظة</template>
    <I9kMenu label="المزيد" placement="top" :groups="groups" />
    <I9kButton variant="primary">حفظ</I9kButton>
  </I9kActionBar>
</div>`,
  }),
};
