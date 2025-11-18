"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  BarChart2,
  FileText,
  MessageSquareQuote,
  Newspaper,
  Settings,
  Facebook,
} from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  // { href: '/content', label: 'Content', icon: FileText },
  { href: "/subreddits", label: "Subreddits", icon: MessageSquareQuote },
  { href: "/posts", label: "Posts", icon: Newspaper },
  { href: "/facebook", label: "Direct", icon: Facebook },
  { href: "/settings", label: "Settings", icon: Settings },
];

function DataberryIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="10" fill="white" />
      <path
        d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z"
        fill="#4F46E5"
      />
      <path
        d="M12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18C15.31 18 18 15.31 18 12C18 8.69 15.31 6 12 6ZM12 16C9.79 16 8 14.21 8 12C8 9.79 9.79 8 12 8C14.21 8 16 9.79 16 12C16 14.21 14.21 16 12 16Z"
        fill="#4F46E5"
      />
    </svg>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();

  return (
    <Sidebar className="bg-indigo-800 text-white" collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center">
            <DataberryIcon />
          </div>
          {state === "expanded" && (
            <h1 className="text-xl font-bold tracking-tight">Social Hub</h1>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="p-4 flex-grow">
        <div className="flex flex-col items-center group-data-[collapsible=icon]:items-start mb-6">
          <Avatar className="h-16 w-16 mb-2">
            <AvatarImage
              src="https://picsum.photos/seed/prashant/100/100"
              alt="Prashant"
              data-ai-hint="profile picture"
            />
            <AvatarFallback>P</AvatarFallback>
          </Avatar>
          {state === "expanded" && (
            <>
              <p className="font-semibold text-lg">Prashant</p>
              <p className="text-sm text-indigo-300">Admin</p>
            </>
          )}
        </div>
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href}
                className="data-[active=true]:bg-indigo-700 data-[active=true]:text-white hover:bg-indigo-700/80"
                tooltip={link.label}
              >
                <Link href={link.href}>
                  <link.icon className="h-5 w-5" />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
