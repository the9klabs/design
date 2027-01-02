import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const migratedComponents = [
  ['I9kButton.vue', 'i9k-button'],
  ['I9kButtonGroup.vue', 'i9k-button-group'],
  ['I9kIconButton.vue', 'i9k-icon-button'],
  ['I9kField.vue', 'i9k-field'],
  ['I9kInput.vue', 'i9k-input'],
  ['I9kCheckboxGroup.vue', 'i9k-checkbox-group'],
  ['I9kRadioGroup.vue', 'i9k-radio-group'],
  ['I9kSelect.vue', 'i9k-select'],
  ['I9kPhoneInput.vue', 'i9k-phone-input'],
  ['I9kCodeInput.vue', 'i9k-code-input'],
  ['I9kTextarea.vue', 'i9k-textarea'],
  ['I9kAnnouncementBar.vue', 'i9k-announcement-bar'],
  ['I9kToast.vue', 'i9k-toast'],
  ['I9kToaster.vue', 'i9k-toaster'],
  ['I9kModal.vue', 'i9k-modal'],
  ['I9kAsciiEmoji.vue', 'i9k-ascii-emoji'],
  ['I9kAskAi.vue', 'i9k-ask-ai'],
  ['I9kLinkCard.vue', 'i9k-link-card'],
  ['I9kProfileCard.vue', 'i9k-profile-card'],
  ['I9kAvatar.vue', 'i9k-avatar'],
  ['I9kBandanaAvatar.vue', 'i9k-bandana-avatar'],
  ['I9kRevealImage.vue', 'i9k-reveal-image'],
  ['I9kProfileMenu.vue', 'i9k-profile-menu'],
  ['I9kMenu.vue', 'i9k-menu'],
  ['I9kActionBar.vue', 'i9k-action-bar'],
  ['I9kTimelineCard.vue', 'i9k-timeline-card'],
  ['I9kBadge.vue', 'i9k-badge'],
  ['I9kCluster.vue', 'i9k-cluster'],
  ['I9kGrid.vue', 'i9k-grid'],
  ['I9kPageContainer.vue', 'i9k-page-container'],
  ['I9kContainer.vue', 'i9k-container'],
  ['I9kBand.vue', 'i9k-band'],
  ['I9kPanel.vue', 'i9k-panel'],
  ['I9kPixelPanel.vue', 'i9k-pixel-panel'],
  ['I9kStat.vue', 'i9k-stat'],
  ['I9kLevelMeter.vue', 'i9k-level-meter'],
  ['I9kSticker.vue', 'i9k-sticker'],
  ['I9kText.vue', 'i9k-text'],
  ['I9kCollapsible.vue', 'i9k-collapsible'],
  ['I9kSection.vue', 'i9k-section'],
  ['I9kBreadcrumb.vue', 'i9k-breadcrumb'],
  ['I9kSidebarLayout.vue', 'i9k-sidebar-layout'],
  ['I9kSideNav.vue', 'i9k-side-nav'],
  ['I9kGlow.vue', 'i9k-glow'],
  ['I9kTabs.vue', 'i9k-tabs'],
  ['I9kChat.vue', 'i9k-chat'],
  ['I9kChatBubble.vue', 'i9k-chat-bubble'],
  ['I9kChatComposer.vue', 'i9k-chat-composer'],
  ['I9kChatOptions.vue', 'i9k-chat-options'],
  ['I9kNinoMaze.vue', 'i9k-nino-maze'],
] as const;

describe('migrated component styles', () => {
  it.each(migratedComponents)('%s owns scoped %s styles', (fileName, className) => {
    const source = readFileSync(resolve('src/components', fileName), 'utf8');

    expect(source).toMatch(/<style\s+scoped>/);
    expect(source).toContain(`.${className}`);
  });
});
