
export function getMyProfile(req, res) {
  return res.status(200).json({
    success: true,
    message: "Profil berhasil diambil",
    data: {
      user: req.user,
    },
  });
}
