import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MdEmail,
  MdLocationOn,
  MdMarkEmailUnread,
  MdNotificationsActive,
  MdPeople,
  MdPhone,
} from "react-icons/md";
import api from "../../api/client";
import { adoptionService } from "../../services/adoptionService";
import { conversationService } from "../../services/conversationService";
import { useAuth } from "../../context/AuthContext";
import { EmptyState } from "../../components/ui/EmptyState";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { StatusBadge } from "../../components/ui/StatusBadge";
import {
  formatDateTime,
  getConversationTitle,
  getSubjectBadge,
} from "../../utils/helpers";

const UserProfilePage = () => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfileActivity = async () => {
      try {
        setLoading(true);

        const [contactsResult, conversationsResult, requestsResult] = await Promise.allSettled([
          api.get("/users/me/contacts"),
          conversationService.getAll(),
          adoptionService.getMine(),
        ]);

        setContacts(
          contactsResult.status === "fulfilled" ? contactsResult.value.data.contacts || [] : []
        );
        setConversations(
          conversationsResult.status === "fulfilled"
            ? conversationsResult.value.conversations || []
            : []
        );
        setRequests(
          requestsResult.status === "fulfilled" ? requestsResult.value.requests || [] : []
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfileActivity();
  }, []);

  const unreadMessageCount = conversations.filter((conversation) =>
    conversation.unreadBy?.some((item) => String(item) === String(user?._id))
  ).length;
  const adoptionUpdateCount = requests.filter((request) => request.status !== "pending").length;
  const recentConversations = conversations.slice(0, 4);
  const recentRequests = [...requests]
    .sort((left, right) => new Date(right.updatedAt || right.createdAt) - new Date(left.updatedAt || left.createdAt))
    .slice(0, 4);

  const getConversationPartner = (conversation) =>
    conversation.participants?.find((participant) => String(participant._id) !== String(user?._id));

  if (loading) {
    return <LoadingSpinner label="Loading your profile..." />;
  }

  return (
    <div className="page-section">
      <div className="container-shell space-y-8">
        <div className="card-panel p-6 md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="soft-label">My profile</p>
              <h1 className="mt-2 text-4xl font-black text-ink">{user?.name}</h1>
              <p className="mt-3 text-sm leading-6 text-muted">
                Your main account summary, recent messages, adoption updates, and vendor or shelter contacts from your activity.
              </p>
            </div>
            <div className="rounded-[1.75rem] bg-primary/10 px-6 py-5 text-center">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-primary">Role</p>
              <p className="mt-2 text-2xl font-black capitalize text-ink">{user?.role}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl bg-orange-50 p-4">
              <div className="flex items-center gap-3 text-sm font-semibold text-ink">
                <MdEmail className="text-primary" /> {user?.email}
              </div>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4">
              <div className="flex items-center gap-3 text-sm font-semibold text-ink">
                <MdPhone className="text-primary" /> {user?.phone || "Phone not added"}
              </div>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4">
              <div className="flex items-center gap-3 text-sm font-semibold text-ink">
                <MdLocationOn className="text-primary" /> {user?.address || "Address not added"}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3 text-sm font-semibold text-muted">
                <MdPeople className="text-primary" /> Past contacts
              </div>
              <p className="mt-3 text-3xl font-black text-ink">{contacts.length}</p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3 text-sm font-semibold text-muted">
                <MdMarkEmailUnread className="text-primary" /> Unread messages
              </div>
              <p className="mt-3 text-3xl font-black text-ink">{unreadMessageCount}</p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3 text-sm font-semibold text-muted">
                <MdNotificationsActive className="text-primary" /> Adoption updates
              </div>
              <p className="mt-3 text-3xl font-black text-ink">{adoptionUpdateCount}</p>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="soft-label">Messages</p>
              <h2 className="mt-2 text-3xl font-black text-ink">Recent conversations</h2>
            </div>
            <Link to="/messages" className="btn-secondary w-fit">
              Open all messages
            </Link>
          </div>

          {recentConversations.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {recentConversations.map((conversation) => {
                const partner = getConversationPartner(conversation);
                const unread = conversation.unreadBy?.some(
                  (item) => String(item) === String(user?._id)
                );

                return (
                  <div key={conversation._id} className="card-panel p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-black text-ink">
                          {getConversationTitle(conversation, user?._id)}
                        </h3>
                        <p className="mt-1 text-sm text-muted">
                          {partner?.organizationName || partner?.name || "Conversation partner"}
                        </p>
                      </div>
                      <span className="rounded-full bg-secondary/10 px-2 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-secondary">
                        {getSubjectBadge(conversation)}
                      </span>
                    </div>
                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted">
                      {conversation.lastMessage || "No messages yet."}
                    </p>
                    <div className="mt-5 flex items-center justify-between text-xs text-muted">
                      <span>{formatDateTime(conversation.lastMessageAt)}</span>
                      {unread ? <span className="font-bold text-primary">New</span> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No conversations yet"
              description="Start a conversation from a pet or product details page to see it here."
            />
          )}
        </div>

        <div>
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="soft-label">Adoption notifications</p>
              <h2 className="mt-2 text-3xl font-black text-ink">Latest adoption updates</h2>
            </div>
            <Link to="/adoption-requests" className="btn-secondary w-fit">
              View all requests
            </Link>
          </div>

          {recentRequests.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {recentRequests.map((request) => (
                <div key={request._id} className="card-panel p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-ink">{request.pet?.name || "Adoption request"}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {request.vendor?.organizationName || request.vendor?.name}
                      </p>
                    </div>
                    <StatusBadge value={request.status} />
                  </div>
                  <p className="mt-4 text-sm leading-6 text-muted">
                    {request.status === "pending"
                      ? "Your request is waiting for review."
                      : `Your request is now ${request.status}.`}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">
                    {request.message || "No additional note was added to this request."}
                  </p>
                  <div className="mt-5 text-xs text-muted">
                    Updated {formatDateTime(request.updatedAt || request.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No adoption notifications yet"
              description="Send an adoption request from a pet details page to track updates here."
            />
          )}
        </div>

        <div>
          <div className="mb-5">
            <p className="soft-label">Past contacts</p>
            <h2 className="mt-2 text-3xl font-black text-ink">Shelters and vendors you interacted with</h2>
          </div>

          {contacts.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {contacts.map((contact) => (
                <div key={contact._id} className="card-panel p-5">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-secondary">
                    {contact.role}
                  </p>
                  <h3 className="mt-2 text-xl font-black text-ink">
                    {contact.organizationName || contact.name}
                  </h3>
                  <p className="mt-3 text-sm text-muted">{contact.email}</p>
                  <p className="text-sm text-muted">{contact.phone || "No phone listed"}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No contacts yet"
              description="Once you message a shelter or place an order, your contact history will appear here."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfilePage;
