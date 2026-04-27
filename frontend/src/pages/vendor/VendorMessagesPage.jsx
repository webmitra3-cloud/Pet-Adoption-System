import { ChatPanel } from "../../components/ChatPanel";

const VendorMessagesPage = () => (
  <div className="space-y-6">
    <div>
      <p className="soft-label">Messages</p>
      <h1 className="section-title">Respond to your customers</h1>
    </div>
    <ChatPanel />
  </div>
);

export default VendorMessagesPage;
