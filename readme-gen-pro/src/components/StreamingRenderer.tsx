export function StreamingRenderer({ stream }) {
  const [content, setContent] = useState("");

  useEffect(() => {
    stream.on("token", t => setContent(p => p + t));
  }, []);

  return <pre>{content}</pre>;
}