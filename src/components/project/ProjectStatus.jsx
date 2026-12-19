export default function ProjectStatus({ status }) {
  if (!status) return null;
  return <p className="status">{status}</p>;
}
