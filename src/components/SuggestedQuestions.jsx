const suggestions = [
  "What is the status of my order ORD-001?",
  "What is your return policy?",
  "I want to cancel order ORD-002",
  "What payment methods do you accept?",
  "I received a damaged product in order ORD-003",
  "I want to speak to a human agent",
]

export default function SuggestedQuestions({ onSelect }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-4 py-12">
      <div className="text-4xl mb-4">🤖</div>
      <h2 className="text-xl font-semibold text-gray-800 mb-1">How can I help you today?</h2>
      <p className="text-sm text-gray-500 mb-8">Choose a question or type your own below</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {suggestions.map((question, i) => (
          <button
            key={i}
            onClick={() => onSelect(question)}
            className="text-left text-sm px-4 py-3 bg-white border border-gray-200 rounded-full text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors shadow-sm"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  )
}
