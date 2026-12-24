export const ACTIONS = [
  { id: 'sit', label: 'Ngồi vào bàn', emoji: '🪑' },
  { id: 'stand', label: 'Đứng lên', emoji: '⬆️' },
  { id: 'typing', label: 'Gõ phím', emoji: '⌨️' },
  { id: 'mouse', label: 'Dùng chuột', emoji: '🖱️' },
  { id: 'screen', label: 'Nhìn màn hình', emoji: '💻' },
  { id: 'chin', label: 'Chống cằm', emoji: '🤔' },
  { id: 'drink', label: 'Uống nước', emoji: '🥤' },
  { id: 'coffee', label: 'Đi pha cà phê', emoji: '🫖' },
  { id: 'stretch', label: 'Vươn vai', emoji: '🙆' },
  { id: 'scratch', label: 'Gãi đầu', emoji: '😵' },
  { id: 'nap', label: 'Ngủ gật', emoji: '💤' },
  { id: 'wave', label: 'Vẫy tay', emoji: '👋' },
  { id: 'sofa_rest', label: 'Ra sofa nghỉ', emoji: '🛋️' },
  { id: 'sofa_sleep', label: 'Nằm ngủ sofa', emoji: '😴' },
  { id: 'run', label: 'Chạy (theo lệnh)', emoji: '🏃' },
  { id: 'window', label: 'Ngắm cửa sổ', emoji: '🪟' },
];

export const EXPRESSIONS = [
  { id: 'calm', label: 'Bình thản', emoji: '😌' },
  { id: 'happy', label: 'Vui vẻ', emoji: '😄' },
  { id: 'focused', label: 'Tập trung', emoji: '🧐' },
  { id: 'surprised', label: 'Ngạc nhiên', emoji: '😲' },
  { id: 'sleepy', label: 'Buồn ngủ', emoji: '😪' },
  { id: 'excited', label: 'Hào hứng', emoji: '🤩' },
  { id: 'confused', label: 'Bối rối', emoji: '😵‍💫' },
  { id: 'cute', label: 'Đáng yêu', emoji: '🥰' },
];

export const AUTO_CHAT_LINES = {
  boss: [
    'Mọi người tiến độ ổn cả chứ? ☕',
    'Hôm nay chốt gọn KPI nhé!',
    'Cần gì cứ nhắn anh nha!',
  ],
  seo: [
    'Dạ, để em xử lý nha!',
    'Top 3 từ khóa lên rồi nè 📈',
    'Đang kiểm tra intent bộ keyword...',
  ],
  it: [
    'Server mượt 100%, không lỗi gì!',
    'Deploy xong rồi nha sếp 🚀',
    'Đang tối ưu tốc độ tải trang...',
  ],
  content: [
    'Ý tưởng tiêu đề mới siêu cuốn!',
    'Để em sửa lại đoạn mở bài nha ✍️',
    'Xong outline 1.500 chữ rồi nè!',
  ],
  social: [
    'Đang tạo file... 📄',
    'Reel hôm nay viral quá trời 🎀',
    'Lên lịch bài fanpage xong rồi ạ!',
  ],
};

export function createInitialState() {
  return {
    autoLife: true,
    paused: false,
    speed: 1,
    mode: 'office', // 'office' | 'chars'
    selectedBearId: null,
    followingBearId: null,
    inspectorTab: 'actions', // 'actions' | 'expressions'
    chatOpen: false,
    chatTab: 'chat', // 'chat' | 'history' | 'tasks' | 'team'
    chatTarget: 'boss',
    activeThreadTitle: 'Chào Boss! Giới thiệu đội ngũ ...',
    toastHidden: false,
    settings: {
      aiMode: 'demo',
      model: 'Claude Sonnet 4',
      apiKey: '',
      dust: true,
      shadows: true,
      autoChat: true,
    },
    messages: [
      {
        role: 'ai',
        sender: 'Boss',
        html: `Chào sếp! Mình là <b>Boss</b>, trưởng phòng của Bear Office. Mình lo vận hành, quản lý dự án, kiểm soát chất lượng và điều phối đội ngũ cho sếp.<br/><br/>
        Đội mình còn có 4 bạn:
        <table>
          <thead><tr><th>Thành viên</th><th>Phụ trách</th></tr></thead>
          <tbody>
            <tr><td>🐼 <b>SEO</b> (gấu trắng)</td><td>SEO website</td></tr>
            <tr><td>🐨 <b>Content</b> (gấu xám)</td><td>Viết nội dung</td></tr>
            <tr><td>🎀 <b>Social</b> (gấu vàng)</td><td>Mạng xã hội</td></tr>
            <tr><td>🐻 <b>IT</b> (gấu nâu nhạt)</td><td>Kỹ thuật</td></tr>
          </tbody>
        </table><br/>
        <b>Cách giao việc:</b> Gõ bất kỳ yêu cầu nào (ví dụ: <i>"Nghiên cứu 10 từ khóa villa Đà Nẵng"</i> hoặc <i>"Viết 1 bài social đăng fanpage"</i>), các bé gấu sẽ tự chạy qua bàn nhau xử lý ngay trong văn phòng 3D!`
      },
      {
        role: 'user',
        text: 'nghiên cứu cho tui bộ từ khóa về villa đà nẵng, 10 từ khóa, đảm bảo từ khóa không trùng intent nhé!'
      },
      {
        role: 'task',
        task: {
          id: 'T261224-213504Y',
          status: 'done',
          cost: '$0.0465',
          owner: 'SEO',
          title: 'Bộ 10 từ khóa Villa Đà Nẵng không trùng intent',
          channel: 'Google Search · Tự động · Boss duyệt',
        }
      },
    ],
    tasks: [
      {
        id: 'T261224-213504Y',
        status: 'done',
        cost: '$0.0465',
        owner: 'SEO',
        title: 'Bộ 10 từ khóa Villa Đà Nẵng không trùng intent',
        channel: 'Google Search · Tự động · Boss duyệt',
      },
    ],
  };
}
