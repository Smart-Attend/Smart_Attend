import { Bell, Search } from "lucide-react";

export default function TopNavbar() {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 flex justify-between items-center">

      <div>

        <h1 className="text-3xl font-bold">
          Dashboard
        </h1>

        <p className="text-gray-500">
          Welcome back, Administrator
        </p>

      </div>

      <div className="flex items-center gap-5">

        <Search className="text-gray-500" />

        <Bell className="text-gray-500" />

        <img
          src="https://i.pravatar.cc/45"
          alt=""
          className="rounded-full"
        />

      </div>

    </div>
  );
}