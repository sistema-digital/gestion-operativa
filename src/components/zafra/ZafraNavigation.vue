<script setup lang="ts">
import {
  ArrowLeftRight,
  LayoutGrid,
  UsersRound,
  UserRoundPlus,
} from "lucide-vue-next";

export type ZafraSection =
  "distribucion" | "personal" | "vacantes" | "movimientos";

const props = defineProps<{
  activeSection: ZafraSection;
}>();

const emit = defineEmits<{
  selectSection: [section: ZafraSection];
}>();

const sections: readonly {
  id: ZafraSection;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "distribucion", label: "Distribución", icon: LayoutGrid },
  { id: "personal", label: "Personal", icon: UsersRound },
  { id: "vacantes", label: "Vacantes", icon: UserRoundPlus },
  { id: "movimientos", label: "Movimientos", icon: ArrowLeftRight },
];

function selectSection(section: ZafraSection): void {
  if (section !== props.activeSection) {
    emit("selectSection", section);
  }
}
</script>

<template>
  <nav
    class="flex min-w-0 items-center gap-1 overflow-x-auto"
    aria-label="Vistas de personal"
  >
    <button
      v-for="section in sections"
      :key="section.id"
      type="button"
      class="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[9px] px-2 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main min-[581px]:gap-[7px] min-[581px]:px-[13px] min-[581px]:py-[9px] min-[581px]:text-xs"
      :class="
        activeSection === section.id
          ? 'bg-main text-white'
          : 'text-gray-600 hover:bg-main/5 hover:text-main'
      "
      :aria-current="activeSection === section.id ? 'page' : undefined"
      @click="selectSection(section.id)"
    >
      <component :is="section.icon" class="h-4 w-4" aria-hidden="true" />
      {{ section.label }}
    </button>
  </nav>
</template>
