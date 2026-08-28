/**
 * Human-friendly grouping + labels for the `custom_analysis_data` object that
 * Retell returns on each call. The field names come from the
 * `post_call_analysis_data` config on the LeMaitre agents (see
 * retell/intake-v2/agent.json and retell/agent.json). Any key not listed here
 * still shows up under the "Other captured fields" group, so the UI never
 * silently drops data when the agent config changes.
 */

export type FieldDef = {
  key: string;
  label: string;
};

export type FieldGroup = {
  title: string;
  fields: FieldDef[];
};

export const FIELD_GROUPS: FieldGroup[] = [
  {
    title: "Call routing",
    fields: [
      { key: "call_purpose", label: "Call purpose" },
      { key: "call_reason", label: "Call reason" },
      { key: "reached_section", label: "Reached section" },
      { key: "reached_phase", label: "Reached phase" },
      { key: "priority", label: "Priority" },
      { key: "caller_frustrated", label: "Caller frustrated" },
      { key: "transferred_to_human", label: "Transferred to human" },
      { key: "caller_disagreed_with_criteria", label: "Disagreed with criteria" },
    ],
  },
  {
    title: "Caller",
    fields: [
      { key: "caller_name", label: "Name" },
      { key: "caller_callback_phone", label: "Callback phone" },
      { key: "caller_extension", label: "Extension" },
      { key: "caller_recovery_group", label: "Recovery group" },
    ],
  },
  {
    title: "Recovery partner",
    fields: [
      { key: "recovery_partner", label: "Recovery partner" },
      { key: "recovery_partner_branch", label: "Branch / office" },
    ],
  },
  {
    title: "Donor",
    fields: [
      { key: "donor_recovery_partner_id", label: "Recovery partner ID" },
      { key: "donor_ref", label: "Donor reference" },
      { key: "donor_first_name", label: "First name" },
      { key: "donor_last_name", label: "Last name" },
      { key: "donor_age_value", label: "Age" },
      { key: "donor_age_unit", label: "Age unit" },
      { key: "donor_age_years", label: "Age (years)" },
      { key: "donor_sex_at_birth", label: "Sex at birth" },
      { key: "donor_height_inches", label: "Height (in)" },
      { key: "donor_weight_kg", label: "Weight (kg)" },
      { key: "donor_scope", label: "Scope" },
    ],
  },
  {
    title: "Death information",
    fields: [
      { key: "donor_death_category", label: "Death category" },
      { key: "donor_pronouncement_type", label: "Pronouncement type" },
      { key: "donor_death_date", label: "Death date" },
      { key: "donor_date_of_death", label: "Date of death" },
      { key: "donor_death_time", label: "Death time" },
      { key: "donor_time_of_death", label: "Time of death" },
      { key: "donor_planned_or_date", label: "Planned OR date" },
      { key: "donor_planned_or_time", label: "Planned OR time" },
      { key: "donor_death_timezone", label: "Time zone" },
      { key: "donor_ischemia_hours", label: "Ischemia (hrs)" },
    ],
  },
  {
    title: "Clinical",
    fields: [
      { key: "donor_cause_of_death", label: "Cause of death" },
      { key: "donor_clinical_course", label: "Clinical course" },
      { key: "donor_medical_social_history", label: "Medical / social history" },
      { key: "donor_red_flags", label: "Red flags" },
      { key: "donor_autopsy_scheduled", label: "Autopsy scheduled" },
      { key: "donor_research_consent", label: "Research consent" },
      { key: "donor_declined_elsewhere", label: "Declined elsewhere" },
      { key: "donor_declined_elsewhere_detail", label: "Declined elsewhere - detail" },
    ],
  },
  {
    title: "Tissue eval",
    fields: [
      { key: "tissues_offered", label: "Tissues offered" },
      { key: "tissues_not_offered", label: "Tissues not offered" },
      { key: "heart_pathology_or_return", label: "Heart pathology / return" },
      { key: "heart_organ_backup", label: "Heart organ backup" },
    ],
  },
  {
    title: "Screener handoff",
    fields: [
      { key: "screener_briefing", label: "Screener briefing" },
      { key: "unanswered_questions", label: "Unanswered questions" },
      { key: "ai_proposed_status", label: "AI proposed status" },
      { key: "ai_proposed_reason", label: "AI proposed reason" },
    ],
  },
];

const KNOWN_KEYS = new Set(
  FIELD_GROUPS.flatMap((g) => g.fields.map((f) => f.key))
);

export function isKnownField(key: string): boolean {
  return KNOWN_KEYS.has(key);
}

/** A value counts as "not captured" when empty, unknown, or a zero-ish number. */
export function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    return v === "" || v === "unknown" || v === "n/a" || v === "none";
  }
  if (typeof value === "number") return value === 0;
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

export function humanizeKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string") {
    if (value.trim() === "") return "-";
    // Turn snake_case enums into readable text, leave free text alone.
    if (/^[a-z0-9]+(_[a-z0-9]+)+$/.test(value)) {
      return value.replace(/_/g, " ");
    }
    return value;
  }
  if (typeof value === "number") return String(value);
  return JSON.stringify(value);
}
