import React, { useState } from "react";
import { FiCopy, FiCheck } from "react-icons/fi";

// **bold** and `inline code`
const renderInline = text =>
    text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
        if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
        }

        if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
            return (
                <code
                    key={i}
                    className="px-1 py-0.5 rounded bg-white/10 text-[0.92em] font-mono"
                >
                    {part.slice(1, -1)}
                </code>
            );
        }

        return part;
    });

const CodeBlock = ({ code }) => {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch { /* ignore */ }
    };

    return (
        <div className="my-2 rounded-lg bg-black/60 border border-white/10 overflow-hidden">
            <div className="flex justify-end px-2 pt-1">
                <button
                    onClick={copy}
                    className="flex items-center gap-1 text-[10px] text-white/50 hover:text-white"
                >
                    {copied ? <FiCheck /> : <FiCopy />}
                    {copied ? "Copied" : "Copy"}
                </button>
            </div>
            <pre className="px-3 pb-3 pt-1 overflow-x-auto text-[12px] leading-5 font-mono text-gray-200">
                <code>{code.replace(/\n$/, "")}</code>
            </pre>
        </div>
    );
};

// paragraphs, bullet / numbered lists, headings (no HTML injection - plain React nodes)
const renderText = text => {
    const blocks = [];
    let list = null;

    const flushList = () => {
        if (list) {
            blocks.push(list);
            list = null;
        }
    };

    text.split("\n").forEach((line, index) => {
        const bullet = line.match(/^\s*[-*•]\s+(.*)/);
        const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)/);
        const heading = line.match(/^#{1,6}\s+(.*)/);

        if (bullet || numbered) {
            const ordered = Boolean(numbered);

            if (!list || list.ordered !== ordered) {
                flushList();
                list = { ordered, items: [], key: index };
            }

            list.items.push((bullet || numbered)[bullet ? 1 : 2]);
            return;
        }

        flushList();

        if (!line.trim()) return;

        blocks.push(
            heading ? (
                <p key={index} className="font-semibold mt-2">
                    {renderInline(heading[1])}
                </p>
            ) : (
                <p key={index} className="mt-1.5 first:mt-0">
                    {renderInline(line)}
                </p>
            )
        );
    });

    flushList();

    return blocks.map(block => {
        if (!block.items) return block;

        const Tag = block.ordered ? "ol" : "ul";

        return (
            <Tag
                key={block.key}
                className={`mt-1.5 ml-5 space-y-1 ${
                    block.ordered ? "list-decimal" : "list-disc"
                }`}
            >
                {block.items.map((item, i) => (
                    <li key={i}>{renderInline(item)}</li>
                ))}
            </Tag>
        );
    });
};

const MessageContent = ({ text }) => {
    // odd indexes are the code inside ``` fences
    const parts = text.split(/```[\w+-]*\n?([\s\S]*?)```/g);

    return (
        <div className="text-[13px] leading-6 break-words">
            {parts.map((part, i) =>
                i % 2 === 1 ? (
                    <CodeBlock key={i} code={part} />
                ) : (
                    <React.Fragment key={i}>{renderText(part)}</React.Fragment>
                )
            )}
        </div>
    );
};

export default MessageContent;
