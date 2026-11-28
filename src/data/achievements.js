
import {
  Sparkles,
  Sprout,
  Orbit,
  Flame,
  ShieldCheck,
  Zap,
  Star,
  Stars,
  Telescope,
  Galaxy,
  Crown,
  Compass,
  Globe2,
  Gem,
} from "lucide-react";

export const achievementGroups = [
  {
    id: "origin",
    name: "Khởi nguyên",
    description: "Những bước chân đầu tiên trên hành trình.",
    icon: Sparkles,
    badges: [
      {
        id: "first-activity",
        name: "Tân Tinh Khởi Hành",
        description: "Ghi nhận hoạt động đầu tiên cho bất kỳ sở thích nào.",
        icon: Sparkles,
      },
      {
        id: "three-active-days",
        name: "Mầm Sao Thức Tỉnh",
        description: "Có ít nhất 3 ngày khác nhau được ghi nhận hoạt động.",
        icon: Sprout,
      },
      {
        id: "ten-active-days",
        name: "Tinh Vân Khai Mở",
        description: "Có ít nhất 10 ngày khác nhau được ghi nhận hoạt động.",
        icon: Orbit,
      },
    ],
  },
  {
    id: "cultivation",
    name: "Tu luyện",
    description: "Tôi luyện ý chí qua những chuỗi ngày bền bỉ.",
    icon: Flame,
    badges: [
      {
        id: "streak-7",
        name: "Tâm Bất Động",
        description: "Đạt chuỗi hoạt động liên tục ít nhất 7 ngày.",
        icon: Flame,
      },
      {
        id: "streak-30",
        name: "Ý Chí Kiên Định",
        description: "Đạt chuỗi hoạt động liên tục ít nhất 30 ngày.",
        icon: ShieldCheck,
      },
      {
        id: "streak-50",
        name: "Tinh Thần Bất Khuất",
        description: "Đạt chuỗi hoạt động liên tục ít nhất 50 ngày.",
        icon: Zap,
      },
      {
        id: "streak-100",
        name: "Vạn Kiếp Bất Khuất",
        description: "Đạt chuỗi hoạt động liên tục ít nhất 100 ngày.",
        icon: Crown,
      },
    ],
  },
  {
    id: "energy",
    name: "Tích lũy tinh lực",
    description: "Tích lũy từng giờ để thắp sáng tinh hà.",
    icon: Star,
    badges: [
      {
        id: "hours-10",
        name: "Ánh Sao Đầu Tiên",
        description:
          "Tổng thời gian hoàn thành của tất cả sở thích đạt ít nhất 10 giờ.",
        icon: Star,
      },
      {
        id: "hours-50",
        name: "Tinh Quang Hội Tụ",
        description:
          "Tổng thời gian hoàn thành của tất cả sở thích đạt ít nhất 50 giờ.",
        icon: Stars,
      },
      {
        id: "hours-100",
        name: "Tinh Hà Rực Sáng",
        description:
          "Tổng thời gian hoàn thành của tất cả sở thích đạt ít nhất 100 giờ.",
        icon: Orbit,
      },
      {
        id: "hours-250",
        name: "Vượt Ngàn Vì Sao",
        description:
          "Tổng thời gian hoàn thành của tất cả sở thích đạt ít nhất 250 giờ.",
        icon: Telescope,
      },
      {
        id: "hours-500",
        name: "Chạm Đến Ngân Hà",
        description:
          "Tổng thời gian hoàn thành của tất cả sở thích đạt ít nhất 500 giờ.",
        icon: Galaxy,
      },
    ],
  },
  {
    id: "exploration",
    name: "Khám phá",
    description: "Mở rộng bản đồ những điều bạn yêu thích.",
    icon: Compass,
    badges: [
      {
        id: "five-hobbies",
        name: "Ngũ Tinh Du Hành",
        description:
          "Có ít nhất 5 sở thích đã phát sinh hoạt động, tức completedHours lớn hơn 0.",
        icon: Compass,
      },
      {
        id: "ten-hobbies-over-100",
        name: "Thập Giới Khai Phá",
        description:
          "Có ít nhất 10 sở thích, mỗi sở thích tích lũy trên 100 giờ.",
        icon: Globe2,
      },
      {
        id: "one-hobby-500",
        name: "Tinh Chủ Một Phương",
        description:
          "Hoàn thành mục tiêu 500 giờ của ít nhất một sở thích.",
        icon: Crown,
      },
    ],
  },
  {
    id: "myth",
    name: "Thần thoại",
    description: "Chinh phục những cột mốc lớn của riêng bạn.",
    icon: Gem,
    badges: [
      {
        id: "three-hobbies-500",
        name: "Tam Giới Chí Tôn",
        description:
          "Hoàn thành mục tiêu 500 giờ của ít nhất 3 sở thích.",
        icon: Crown,
      },
      {
        id: "universe-500",
        name: "Vũ Trụ Đại Thành",
        description:
          "Tổng thời gian hoàn thành của tất cả sở thích đạt ít nhất 500 giờ.",
        icon: Gem,
      },
    ],
  },
];

export const allAchievements = achievementGroups.flatMap((group) =>
  group.badges.map((badge) => ({
    ...badge,
    groupId: group.id,
    groupName: group.name,
  }))
);
