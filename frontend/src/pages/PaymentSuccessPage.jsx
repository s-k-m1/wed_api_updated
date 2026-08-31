import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { CheckCircle, XCircle, Loader2, CalendarHeart } from "lucide-react";
import api from "../services/api";

export default function PaymentSuccessPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your payment...");
  const [txId, setTxId] = useState("");
  const [isBookingDeposit, setIsBookingDeposit] = useState(false);

  useEffect(() => {
    const pidx = params.get("pidx");
    const queryStatus = params.get("status");
    const bookingRequestId = params.get("bookingRequestId");

    if (!pidx) {
      setStatus("error");
      setMessage("Missing payment reference. Please check your payment history.");
      return;
    }

    if (queryStatus && queryStatus !== "Completed") {
      setStatus("failed");
      setMessage(queryStatus === "User canceled" ? "Payment was cancelled." : `Payment status: ${queryStatus}`);
      return;
    }

    const verifyPromise = bookingRequestId
      ? api.get(`/booking-requests/booking-khalti/verify`, { params: { pidx, bookingRequestId } })
      : api.get(`/payments/khalti/verify`, { params: { pidx } });

    verifyPromise
      .then((res) => {
        const data = res.data?.data;
        if (data?.verified) {
          setStatus("success");
          setIsBookingDeposit(!!bookingRequestId);
          setMessage(bookingRequestId
            ? "Your wedding deposit has been verified! Your booking request is now pending review by our team."
            : "Payment successful! Thank you.");
          setTxId(data.transactionId || "");
        } else {
          setStatus("failed");
          setMessage(`Payment ${data?.status || "not completed"}. Please try again.`);
        }
      })
      .catch(() => {
        setStatus("failed");
        setMessage("Could not verify payment. Please check your payment history.");
      });
  }, [params]);

  useEffect(() => {
    if (status === "loading") return;
    const timer = setTimeout(() => navigate(isBookingDeposit ? "/portal" : "/portal"), 5000);
    return () => clearTimeout(timer);
  }, [status, navigate, isBookingDeposit]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="bg-card rounded-2xl border border-border shadow-lg p-8 max-w-md w-full text-center space-y-5">
        {status === "loading" && (
          <>
            <Loader2 size={48} className="animate-spin text-primary mx-auto" />
            <p className="text-sm text-muted-foreground">{message}</p>
          </>
        )}
        {status === "success" && (
          <>
            <div className="size-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
              <CheckCircle size={32} className="text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
              {isBookingDeposit ? "Deposit Verified!" : "Payment Successful"}
            </h2>
            <p className="text-sm text-muted-foreground">{message}</p>
            {txId && <p className="text-xs text-muted-foreground">Transaction: <span className="font-mono">{txId}</span></p>}
            {isBookingDeposit && (
              <p className="text-xs text-primary font-medium bg-primary/5 rounded-lg px-3 py-2">
                Our team will review your booking request and get back to you within 24 hours.
              </p>
            )}
            <p className="text-xs text-muted-foreground">Redirecting to your portal in a few seconds...</p>
            <button onClick={() => navigate("/portal")} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-medium hover:opacity-90 transition-opacity">
              {isBookingDeposit ? <><CalendarHeart size={14} /> Track booking in my portal</> : "Back to Portal"}
            </button>
          </>
        )}
        {(status === "failed" || status === "error") && (
          <>
            <div className="size-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
              <XCircle size={32} className="text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Payment Not Completed</h2>
            <p className="text-sm text-muted-foreground">{message}</p>
            <p className="text-xs text-muted-foreground">Redirecting to your portal in a few seconds...</p>
            <button onClick={() => navigate("/portal")} className="w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-medium hover:opacity-90 transition-opacity">
              Back to Portal
            </button>
          </>
        )}
      </div>
    </div>
  );
}
