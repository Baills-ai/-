export default function handler(req, res) {
  res.status(410).json({
    error: "アップロード方式が更新されました。ページを再読み込みしてください。"
  });
}
