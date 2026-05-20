import { CheckCircle2, Clock, XCircle } from "lucide-react";

export default function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "placano":
      return (
        <span className="badge badge-success">
          <CheckCircle2 className="w-4 h-4" /> Plačano
        </span>
      );
    case "neplacano":
      return (
        <span className="badge badge-muted">
          <Clock className="w-4 h-4" /> Še ni plačano
        </span>
      );
    case "delno":
      return (
        <span className="badge badge-warning">
          <Clock className="w-4 h-4" /> Delno plačano
        </span>
      );
    case "zapadlo":
      return (
        <span className="badge badge-danger">
          <XCircle className="w-4 h-4" /> Zapadlo
        </span>
      );
    case "aktiven":
      return <span className="badge badge-success">Aktiven</span>;
    case "neaktiven":
      return <span className="badge badge-muted">Neaktiven</span>;
    case "v_mirovanju":
      return <span className="badge badge-warning">V mirovanju</span>;
    default:
      return <span className="badge badge-muted">{status}</span>;
  }
}
