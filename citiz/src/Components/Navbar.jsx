import React from "react";
import {
  Navbar,
  Typography,
  Button,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
} from "@material-tailwind/react";
import {
  ChevronDownIcon,
  InformationCircleIcon,
  PowerIcon,
  UserCircleIcon,
} from "@heroicons/react/24/solid";
import logo from "../assets/logo.png";

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// Profile section: round avatar + name, opens a small menu.
function ProfileMenu({ user, onProfileClick, onSignOut }) {
  const [open, setOpen] = React.useState(false);

  return (
    <Menu open={open} handler={setOpen} placement="bottom-end">
      <MenuHandler>
        <Button
          variant="text"
          color="blue-gray"
          className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 normal-case"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-gray-900 text-xs font-semibold text-white">
            {initials(user.name)}
          </span>
          <span className="hidden text-sm font-medium sm:block">
            {user.name}
          </span>
          <ChevronDownIcon
            strokeWidth={2.5}
            className={`h-3 w-3 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </Button>
      </MenuHandler>

      <MenuList className="p-1">
        {/* who is logged in */}
        <div className="px-3 py-2">
          <Typography variant="small" color="blue-gray" className="font-semibold">
            {user.name}
          </Typography>
          {user.role && (
            <Typography variant="small" color="gray" className="font-normal capitalize">
              {user.role}
            </Typography>
          )}
        </div>

        <hr className="my-1 border-blue-gray-50" />

        <MenuItem
          onClick={onProfileClick}
          className="flex items-center gap-2 rounded"
        >
          <UserCircleIcon className="h-4 w-4" />
          <Typography variant="small" className="font-medium">
            My profile
          </Typography>
        </MenuItem>

        <MenuItem
          onClick={onSignOut}
          className="flex items-center gap-2 rounded hover:bg-red-500/10 focus:bg-red-500/10"
        >
          <PowerIcon className="h-4 w-4 text-red-500" />
          <Typography variant="small" className="font-medium text-red-500">
            Sign out
          </Typography>
        </MenuItem>
      </MenuList>
    </Menu>
  );
}

export function ComplexNavbar({
  user, // e.g. { name: "Ramesh Kumar", role: "citizen" } or null when logged out
  onLoginClick,
  onSignOut,
  onProfileClick,
  aboutHref = "#about",
  contactHref = "#contact",
}) {
  return (
    <Navbar className="mx-auto max-w-screen-xl p-2 lg:rounded-full lg:pl-6">
      <div className="grid grid-cols-[auto_1fr_auto] items-center text-blue-gray-900">
        {/* Left: brand */}
        <div className="flex items-center">
          <Typography
            as="a"
            href="/"
            className="ml-2 flex cursor-pointer items-center gap-2 py-1.5 font-semibold"
          >
            <img
              src={logo}
              alt="Citiz"
              className="h-9 w-9 object-contain"
            />
            <span>Citiz</span>
          </Typography>
        </div>

        {/* Center: primary page links */}
        <div className="flex items-center justify-center gap-1 sm:gap-2">
          <Typography
            as="a"
            href={aboutHref}
            variant="small"
            className="flex items-center gap-2 rounded-full px-3 py-2 font-medium text-blue-gray-900 hover:bg-blue-gray-50"
          >
            <InformationCircleIcon className="h-[18px] w-[18px] text-blue-gray-500" />
            About
          </Typography>

          <Typography
            as="a"
            href={contactHref}
            variant="small"
            className="rounded-full px-3 py-2 font-medium text-blue-gray-900 hover:bg-blue-gray-50"
          >
            Contact Us
          </Typography>
        </div>

        {/* Right: profile (or Log in when nobody is signed in) */}
        {user ? (
          <ProfileMenu
            user={user}
            onProfileClick={onProfileClick}
            onSignOut={onSignOut}
          />
        ) : (
          <Button size="sm" variant="text" onClick={onLoginClick}>
            <span>Log in</span>
          </Button>
        )}
      </div>
    </Navbar>
  );
}

export default ComplexNavbar;