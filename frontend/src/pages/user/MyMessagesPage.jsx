import { ChatPanel } from "../../components/ChatPanel";

const MyMessagesPage = () => (
  <div className="page-section">
    <div className="container-shell space-y-6">
      <div>
        <p className="soft-label">Messages</p>
        <h1 className="section-title">Talk with shelters and vendors</h1>
      </div>
      <ChatPanel />
    </div>
  </div>
);

export default MyMessagesPage;
