"use client";

import HeaderContent from "@/admin/shared/components/HeaderContent";
import MessagesList from "./components/MessagesList";

export default function MessagesPage() {
    return (
        <section>
            <HeaderContent>
                <h2 className="font-display font-bold text-2xl text-white tracking-tight">
                    MESSAGES
                </h2>
                <p className="font-mono text-xs text-text-muted uppercase tracking-wider">
                    Contact form inbox
                </p>
            </HeaderContent>
            <MessagesList />
        </section>
    );
}
