"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useChannelStore } from "@/store/channelStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { channelNameToSlug } from "@/lib/slug";

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateChannelModal({
  isOpen,
  onClose,
}: CreateChannelModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"public" | "private">("public");
  const [error, setError] = useState("");
  const { createChannel, isLoading } = useChannelStore();

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Channel name is required");
      return;
    }

    try {
      const channel = await createChannel(name.trim(), description.trim() || undefined, type);
      // Reset form
      setName("");
      setDescription("");
      setType("public");
      onClose();
      // Navigate to the new channel
      const slug = channelNameToSlug(name.trim());
      router.push(`/channel/${slug}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create channel";
      setError(message);
    }
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    setType("public");
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Create Channel
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="name"
              label="Channel Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="general"
              required
              maxLength={50}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this channel about?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-900 placeholder:text-gray-400"
                rows={3}
                maxLength={200}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Channel Type
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="public"
                    checked={type === "public"}
                    onChange={(e) =>
                      setType(e.target.value as "public" | "private")
                    }
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Public</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="private"
                    checked={type === "private"}
                    onChange={(e) =>
                      setType(e.target.value as "public" | "private")
                    }
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Private</span>
                </label>
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="flex-1"
              >
                Create
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
