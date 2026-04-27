import { ChatPanel } from "../../components/ChatPanel";

const ManageMessagesPage = () => (
  <div className="space-y-6">
    <div>
      <p className="soft-label">Messages</p>
      <h1 className="section-title">Inspect platform conversations</h1>
    </div>
    <ChatPanel />
  </div>
);

export default ManageMessagesPage;
