import type { Meta, StoryObj } from '@storybook/vue3-vite';

import I9kBadge from '../src/components/I9kBadge.vue';
import I9kBand from '../src/components/I9kBand.vue';
import I9kButton from '../src/components/I9kButton.vue';
import I9kCluster from '../src/components/I9kCluster.vue';
import I9kContainer from '../src/components/I9kContainer.vue';
import I9kGrid from '../src/components/I9kGrid.vue';
import I9kPanel from '../src/components/I9kPanel.vue';
import I9kSectionHeading from '../src/components/I9kSectionHeading.vue';

const meta = {
  title: 'Components/I9kBand',
  component: I9kBand,
  args: { as: 'section' },
} satisfies Meta<typeof I9kBand>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => ({
    components: { I9kBadge, I9kBand, I9kButton, I9kCluster, I9kContainer, I9kSectionHeading },
    setup: () => ({ args }),
    template: `
      <I9kContainer>
        <I9kBand v-bind="args" aria-labelledby="band-workshop">
          <I9kSectionHeading id="band-workshop" title="Join the next workshop" description="Buttons and badges keep their own colors on the band." />
          <I9kCluster>
            <I9kButton variant="primary">Reserve a seat</I9kButton>
            <I9kButton>See the schedule</I9kButton>
            <I9kBadge>Seats available</I9kBadge>
          </I9kCluster>
        </I9kBand>
      </I9kContainer>
    `,
  }),
};

export const AlternatingSections: Story = {
  render: () => ({
    components: { I9kBand, I9kContainer, I9kGrid, I9kPanel, I9kSectionHeading },
    template: `
      <I9kContainer>
        <section aria-labelledby="band-learn" style="padding-block: var(--spacing-18)">
          <I9kSectionHeading id="band-learn" title="What you learn" description="This section sits on the page itself." />
        </section>
        <I9kBand as="section" aria-labelledby="band-process">
          <I9kSectionHeading id="band-process" title="How we work" description="The band reaches the edges; the content keeps its column." />
          <I9kGrid :columns="2">
            <I9kPanel size="sm">Plan the change together.</I9kPanel>
            <I9kPanel size="sm">Build it, then review it.</I9kPanel>
          </I9kGrid>
        </I9kBand>
        <section aria-labelledby="band-next" style="padding-block: var(--spacing-18)">
          <I9kSectionHeading id="band-next" title="What comes next" description="Back on the page, so the new topic stands out." />
        </section>
        <I9kBand as="section" aria-labelledby="band-questions">
          <I9kSectionHeading id="band-questions" title="Questions" description="Every other section gets a band." />
          <I9kPanel size="sm">You need some coding experience to join.</I9kPanel>
        </I9kBand>
      </I9kContainer>
    `,
  }),
};

export const Rtl: Story = {
  render: () => ({
    components: { I9kBand, I9kContainer, I9kPanel, I9kSectionHeading },
    template: `
      <I9kContainer dir="rtl" lang="ar">
        <I9kBand as="section" aria-labelledby="band-arabic">
          <I9kSectionHeading id="band-arabic" title="بنشتغل إزاي" description="تلات خطوات وفريق واحد." />
          <I9kPanel size="sm">بنفهم المشكلة الأول، وبعدها نبني ونراجع مع بعض.</I9kPanel>
        </I9kBand>
      </I9kContainer>
    `,
  }),
};
