import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { paymentService } from "../services/paymentService";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

const PaymentReturnPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("Verifying payment...");

  useEffect(() => {
    const verifyPayment = async () => {
      const pidx = searchParams.get("pidx");
      const khaltiStatus = searchParams.get("status");

      if (!pidx) {
        const message =
          khaltiStatus && khaltiStatus !== "Completed"
            ? `Khalti returned: ${khaltiStatus}. No order was created.`
            : "Payment response is missing pidx.";
        setStatus(message);
        toast.error(message);
        return;
      }

      try {
        const response = await paymentService.verifyKhalti({ pidx });
        setStatus("Payment verified. Redirecting to your orders...");
        toast.success(response.message || "Payment successful");
        setTimeout(() => navigate("/orders", { replace: true }), 1600);
      } catch (error) {
        const message =
          error.response?.data?.message ||
          (khaltiStatus && khaltiStatus !== "Completed"
            ? `Khalti returned: ${khaltiStatus}. No order was created.`
            : "Payment verification failed");
        setStatus(message);
        toast.error(message);
      }
    };

    verifyPayment();
  }, [navigate, searchParams]);

  return <LoadingSpinner label={status} />;
};

export default PaymentReturnPage;
