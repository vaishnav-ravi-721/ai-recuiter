sed -i '453,456d' server/services/aiService.ts
cat << 'INNER_EOF' >> server/services/aiService.ts
    } catch (e) {
        console.error('Error transliterating:', e);
        return text;
    }
}
INNER_EOF
