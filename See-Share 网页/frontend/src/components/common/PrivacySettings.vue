<template>
  <div class="privacy-settings">
    <div class="privacy-section">
      <label class="privacy-label">可见性</label>
      <div class="privacy-options">
        <label class="privacy-option" :class="{ active: modelValue.visibility === 'public' }">
          <input
            type="radio"
            :value="'public'"
            :checked="modelValue.visibility === 'public'"
            @change="update('visibility', 'public')"
          />
          <span class="option-icon">🌐</span>
          <span class="option-text">
            <strong>公开</strong>
            <small>所有用户可见</small>
          </span>
        </label>
        <label class="privacy-option" :class="{ active: modelValue.visibility === 'private' }">
          <input
            type="radio"
            :value="'private'"
            :checked="modelValue.visibility === 'private'"
            @change="update('visibility', 'private')"
          />
          <span class="option-icon">🔒</span>
          <span class="option-text">
            <strong>私密</strong>
            <small>仅自己可见</small>
          </span>
        </label>
      </div>
    </div>

    <div class="privacy-section" v-if="modelValue.visibility === 'public'">
      <label class="privacy-label">展示内容</label>
      <div class="privacy-options">
        <label class="privacy-option" :class="{ active: modelValue.showAnnotations }">
          <input
            type="radio"
            :value="true"
            :checked="modelValue.showAnnotations"
            @change="update('showAnnotations', true)"
          />
          <span class="option-icon">📝</span>
          <span class="option-text">
            <strong>图片 + 文字批注</strong>
            <small>同时展示照片和批注信息</small>
          </span>
        </label>
        <label class="privacy-option" :class="{ active: !modelValue.showAnnotations }">
          <input
            type="radio"
            :value="false"
            :checked="!modelValue.showAnnotations"
            @change="update('showAnnotations', false)"
          />
          <span class="option-icon">🖼</span>
          <span class="option-text">
            <strong>仅展示图片</strong>
            <small>隐藏所有文字批注</small>
          </span>
        </label>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ visibility: 'private', showAnnotations: true }),
  },
})
const emit = defineEmits(['update:modelValue'])

function update(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}
</script>

<style scoped>
.privacy-settings {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.privacy-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.privacy-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.privacy-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.privacy-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.15s;
}

.privacy-option input {
  display: none;
}

.privacy-option:hover {
  border-color: var(--color-accent);
  background: rgba(0, 113, 227, 0.02);
}

.privacy-option.active {
  border-color: var(--color-accent);
  background: rgba(0, 113, 227, 0.04);
}

.option-icon {
  font-size: 22px;
  flex-shrink: 0;
}

.option-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-text strong {
  font-size: 14px;
  font-weight: 600;
}

.option-text small {
  font-size: 12px;
  color: var(--color-text-secondary);
}

@media (max-width: 767px) {
  .privacy-settings {
    gap: 16px;
  }
  .privacy-options {
    gap: 6px;
  }
  .privacy-option {
    padding: 12px 14px;
    gap: 10px;
  }
  .option-icon {
    font-size: 20px;
  }
  .option-text strong {
    font-size: 13px;
  }
  .option-text small {
    font-size: 11px;
  }
  .privacy-label {
    font-size: 12px;
  }
}
</style>
