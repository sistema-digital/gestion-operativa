<script setup lang="ts">
import { CircleAlert, MapPin, UsersRound, UserRoundX } from "lucide-vue-next";

import type { ZafraIndicadoresGlobales } from "@/stores/dbequipos/zafra/zafra.types";

defineProps<{
  indicadores: ZafraIndicadoresGlobales | null;
}>();

const cards = [
  {
    key: "personalRegistrado",
    label: "Personal registrado",
    icon: UsersRound,
    tone: "text-main bg-main/5 border-main/10",
  },
  {
    key: "vacantes",
    label: "Vacantes",
    icon: UserRoundX,
    tone: "text-amber-700 bg-amber-50 border-amber-200",
  },
  {
    key: "sinFrente",
    label: "Sin frente",
    icon: MapPin,
    tone: "text-slate-600 bg-slate-50 border-slate-200",
  },
  {
    key: "sinTurno",
    label: "Personal sin turno",
    icon: CircleAlert,
    tone: "text-slate-600 bg-slate-50 border-slate-200",
  },
] as const;
</script>

<template>
  <section
    class="grid grid-cols-2 gap-2 lg:grid-cols-4"
    aria-label="Indicadores globales de distribución"
  >
    <article
      v-for="card in cards"
      :key="card.key"
      class="flex min-w-0 items-center gap-2 rounded-lg border bg-white px-2.5 py-2 shadow-sm"
      :class="card.tone"
    >
      <component :is="card.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
      <div class="min-w-0">
        <p class="truncate text-[10px] font-semibold text-gray-500 sm:text-xs">
          {{ card.label }}
        </p>
        <p class="text-sm font-bold text-gray-900 sm:text-base">
          {{ indicadores?.[card.key] ?? 0 }}
        </p>
      </div>
    </article>
  </section>
</template>
