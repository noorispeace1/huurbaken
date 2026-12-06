import DashboardSpinner from "@/component/dashboard/DashboardSpinner";

export default function DashboardLoading() {
  return (
    <DashboardSpinner
      variant="section"
      label="Loading Huurbaken Dashboard..."
      sublabel="Fetching your workspace data"
    />
  );
}
