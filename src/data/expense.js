
export const expenseCategories = [
  {
    id: "equipment",
    name: "Dụng cụ và thiết bị",
    icon: "Package",
  },
  {
    id: "course",
    name: "Khóa học",
    icon: "GraduationCap",
  },
  {
    id: "book",
    name: "Sách và tài liệu",
    icon: "BookOpen",
  },
  {
    id: "material",
    name: "Nguyên vật liệu",
    icon: "Palette",
  },
  {
    id: "travel",
    name: "Di chuyển và trải nghiệm",
    icon: "MapPin",
  },
  {
    id: "membership",
    name: "Phí tham gia và thành viên",
    icon: "Users",
  },
  {
    id: "software",
    name: "Phần mềm và ứng dụng",
    icon: "Monitor",
  },
  {
    id: "other",
    name: "Chi phí khác",
    icon: "Wallet",
  },
];

export const getExpenseCategoryName = (categoryId) => {
  return (
    expenseCategories.find((category) => category.id === categoryId)
      ?.name || "Chi phí khác"
  );
};
