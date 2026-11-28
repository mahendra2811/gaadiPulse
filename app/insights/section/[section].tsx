import { useLocalSearchParams } from "expo-router";
import { InsightDetail } from "@/src/features/reports/InsightDetail";
import { InsightSectionDetail } from "@/src/features/reports/InsightSectionDetail";

export default function InsightSectionRoute() {
  const params = useLocalSearchParams<{ section?: string }>();
  if (params.section === "maintenance" || params.section === "documents")
    return <InsightSectionDetail section={params.section} />;
  return <InsightDetail mode="section" />;
}
