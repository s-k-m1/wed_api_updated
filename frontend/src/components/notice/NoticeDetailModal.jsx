import { useAuth } from "../../context/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Megaphone, User, UserCog } from "lucide-react";

const priorityColor = {
  HIGH: "bg-red-100 text-red-700 border-red-200",
  MEDIUM: "bg-yellow-100 text-yellow-700 border-yellow-200",
  LOW: "bg-green-100 text-green-700 border-green-200",
};

const targetLabel = {
  ALL: "Everyone",
  CLIENTS_ONLY: "Clients Only",
  PLANNERS_ONLY: "Planners Only",
};

export default function NoticeDetailModal({ notice, open, onOpenChange }) {
  const { user } = useAuth();
  if (!notice) return null;

  const message =
    user?.role === "PLANNER" && notice.plannerMessage
      ? notice.plannerMessage
      : user?.role === "CLIENT" && notice.clientMessage
        ? notice.clientMessage
        : notice.content;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2 flex-wrap pr-6">
            <Megaphone size={18} className="text-primary" />
            <DialogTitle>{notice.title}</DialogTitle>
          </div>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={(priorityColor[notice.priority] || priorityColor.MEDIUM) + " text-xs"}>{notice.priority}</Badge>
            <Badge variant="secondary" className="text-xs">{targetLabel[notice.targetType] || "Everyone"}</Badge>
            <span className="text-xs text-muted-foreground">{new Date(notice.createdAt).toLocaleString()}</span>
          </div>
          <div>
            <DialogDescription className="mb-1">Message</DialogDescription>
            <p className="text-sm text-foreground whitespace-pre-wrap bg-muted/40 rounded-lg p-3">
              {message || "No message provided."}
            </p>
          </div>
          {notice.clientMessage && notice.plannerMessage && (
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><User size={12} /> For clients</span>
              <span className="flex items-center gap-1"><UserCog size={12} /> For planners</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
