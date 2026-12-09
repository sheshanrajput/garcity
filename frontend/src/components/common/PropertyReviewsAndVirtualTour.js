"use client";

import { useState } from "react";
import {
  Star,
  Eye,
  Compass,
  Layers,
  Wallet,
  Sparkles,
  CheckCircle2,
  Glasses,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const TOUR_ROOMS = [
  {
    id: "living",
    label: "Living Room (360°)",
    narration:
      "AI Tour Guide: Double-height living area with Italian marble flooring, cross-ventilation, and floor-to-ceiling East-facing glass.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "kitchen",
    label: "Modular Kitchen",
    narration:
      "AI Tour Guide: Quartz countertop island with utility balcony, piped PNG gas connection, and concealed chimney ducting.",
    image:
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "balcony",
    label: "Sky Deck & View",
    narration:
      "AI Tour Guide: 180-degree unobstructed landscaped podium view with toughened glass railing and evening mood lighting.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
  },
];

const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    author: "Rohan Desai",
    tag: "Verified Site Visitor",
    rating: 5,
    date: "Nov 2026",
    comment:
      "Visited the sample flat last week — build quality, natural light, and clubhouse amenities are top notch for the price bracket.",
  },
  {
    id: "rev-2",
    author: "Meera Shah",
    tag: "Homebuyer",
    rating: 4,
    date: "Oct 2026",
    comment:
      "Clear GujRERA documentation and zero hidden brokerage. Connectivity to Ring Road and metro station is very convenient.",
  },
];

export default function PropertyReviewsAndVirtualTour({ property }) {
  const [activeRoom, setActiveRoom] = useState(TOUR_ROOMS[0]);
  const [vrMode, setVrMode] = useState(false);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSaved, setReviewSaved] = useState(false);

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: reviewerName.trim(),
        tag: "GarCity User",
        rating: reviewRating,
        date: "Just now",
        comment: reviewComment.trim(),
      },
      ...prev,
    ]);
    setReviewerName("");
    setReviewComment("");
    setReviewSaved(true);
    setTimeout(() => setReviewSaved(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Detailed Unit & Financial Specs */}
      <Card id="specs">
        <CardHeader>
          <CardTitle className="text-lg">Unit, Floor &amp; Charges Breakdown</CardTitle>
          <CardDescription>
            Floor configuration, facing orientation, maintenance, and brokerage transparency
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <Layers className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Floor / Total Floors</span>
            </div>
            <div className="font-bold">7th of 14 Floors</div>
          </div>
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <Compass className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Facing Direction</span>
            </div>
            <div className="font-bold">East / North-East</div>
          </div>
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <Wallet className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Maintenance Charges</span>
            </div>
            <div className="font-bold">₹3,200 / month</div>
          </div>
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
            <div className="text-muted-foreground mb-1">Brokerage</div>
            <div className="font-bold text-emerald-600 dark:text-emerald-400">
              Zero Brokerage (Direct)
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
            <div className="text-muted-foreground mb-1">Furnishing</div>
            <div className="font-bold">Semi-Furnished / Modular</div>
          </div>
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
            <div className="text-muted-foreground mb-1">Builder</div>
            <div className="font-bold truncate">{property?.builder || "Verified Partner"}</div>
          </div>
        </CardContent>
      </Card>

      {/* 360 Virtual Tour, AR/VR & AI Walkthrough */}
      <Card id="virtual-tour">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Interactive 360° Virtual Tour &amp; AI Guide</span>
            </CardTitle>
            <CardDescription>
              Explore rooms remotely in 360° panoramic or AR/VR walkthrough mode
            </CardDescription>
          </div>
          <Button
            type="button"
            size="sm"
            variant={vrMode ? "default" : "outline"}
            onClick={() => setVrMode((v) => !v)}
          >
            <Glasses className="w-4 h-4" />
            <span>{vrMode ? "VR Split View Active" : "Launch VR / AR Preview"}</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {TOUR_ROOMS.map((room) => (
              <Button
                key={room.id}
                type="button"
                size="sm"
                variant={activeRoom.id === room.id ? "default" : "outline"}
                onClick={() => setActiveRoom(room)}
              >
                {room.label}
              </Button>
            ))}
          </div>

          <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden border border-border bg-muted">
            {vrMode ? (
              <div className="grid grid-cols-2 h-full gap-0.5 bg-black">
                <img
                  src={activeRoom.image}
                  alt={`${activeRoom.label} left eye`}
                  className="w-full h-full object-cover"
                />
                <img
                  src={activeRoom.image}
                  alt={`${activeRoom.label} right eye`}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <img
                src={activeRoom.image}
                alt={activeRoom.label}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <Badge variant="default" className="gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{vrMode ? "VR Stereoscopic Mode" : "360° Interactive View"}</span>
              </Badge>
            </div>
            <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-black/75 backdrop-blur-xs text-white text-xs leading-relaxed">
              {activeRoom.narration}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Property Reviews & Ratings */}
      <Card id="reviews">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Resident &amp; Visitor Reviews</CardTitle>
              <CardDescription>Verified buyer and site-visit feedback</CardDescription>
            </div>
            <Badge variant="secondary" className="w-fit gap-1 text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>4.6 / 5 ({reviews.length} Reviews)</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-xl border border-border bg-muted/30 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{rev.author}</span>
                    <Badge variant="outline" className="text-[10px]">{rev.tag}</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{rev.rating}.0</span>
                    <span className="text-muted-foreground font-normal ml-1">{rev.date}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddReview} className="p-4 rounded-xl border border-border space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Add Your Review
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                required
                placeholder="Your Name"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Average</option>
                <option value={2}>2 Stars — Below Average</option>
              </select>
            </div>
            <Textarea
              required
              rows={2}
              placeholder="Share your experience with the project, locality, or builder..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
            <div className="flex items-center gap-3">
              <Button type="submit" size="sm">Submit Review</Button>
              {reviewSaved && (
                <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Review added!
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
