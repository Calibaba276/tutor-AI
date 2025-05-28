
import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQ = () => {
  const faqs = [
    {
      question: "Is Tutor.AI really free?",
      answer: "Yes, we offer a free tier with basic features. Premium plans are available for advanced functionality and unlimited usage."
    },
    {
      question: "What kind of files can I upload?",
      answer: "You can upload PDFs, text files, Word documents, and link YouTube videos for analysis and summarization."
    },
    {
      question: "How accurate are the summaries?",
      answer: "Our AI uses advanced natural language processing to provide highly accurate summaries, though we always recommend reviewing the original content for critical information."
    },
    {
      question: "Can I use tutor.AI for any subject?",
      answer: "Absolutely! tutor.AI works across all subjects and academic levels, from high school to graduate studies."
    },
    {
      question: "Is my data secure?",
      answer: "Yes, we take data security seriously. All uploads are encrypted and we never share your personal information or study materials."
    }
  ];

  return (
    <div id='faq' className="py-16 px-4 bg-gray-50 scroll-mt-16">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Frequently Asked Questions</h2>
        <p className="text-center text-gray-600 mb-12">
          Find answers to the most common questions about tutor.AI
        </p>
        
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="bg-white rounded-lg border border-gray-200">
              <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                <span className="font-semibold text-gray-900">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-gray-600">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default FAQ;
